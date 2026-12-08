const express = require('express');
const cors = require('cors');
const { z } = require('zod');
const { AccessToken, RoomServiceClient } = require('livekit-server-sdk');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3001;
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY;
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET;
const LIVEKIT_SERVER_URL = process.env.LIVEKIT_SERVER_URL || process.env.LIVEKIT_HOST;
const LIVEKIT_HOST = process.env.LIVEKIT_HOST;

const hasDirectAuth = Boolean(LIVEKIT_API_KEY && LIVEKIT_API_SECRET && LIVEKIT_SERVER_URL);
const roomService = hasDirectAuth && LIVEKIT_HOST
  ? new RoomServiceClient(LIVEKIT_HOST, LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
  : null;

if (!LIVEKIT_API_KEY || !LIVEKIT_API_SECRET || !LIVEKIT_SERVER_URL) {
  console.warn(
    'Missing LiveKit credentials. Set LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and LIVEKIT_SERVER_URL to enable token minting.'
  );
}

const requestSchema = z.object({
  roomName: z.string().min(1).optional(),
  participantName: z.string().min(1).optional(),
  metadata: z.union([z.record(z.any()), z.string()]).optional(),
  canPublish: z.boolean().optional(),
  canSubscribe: z.boolean().optional(),
});

function buildDefaults() {
  return {
    roomName: `netrai-room-${Math.random().toString(36).slice(2, 8)}`,
    participantName: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  };
}

async function createDirectToken(params) {
  if (!hasDirectAuth) {
    throw new Error('LIVEKIT_API_KEY, LIVEKIT_API_SECRET, and LIVEKIT_SERVER_URL are required to mint tokens locally');
  }

  const { roomName, participantName, metadata, canPublish, canSubscribe } = params;

  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: participantName,
    ttl: Number(process.env.LIVEKIT_TOKEN_TTL_SECONDS || 3600),
  });

  const grant = {
    room: roomName,
    roomJoin: true,
    canPublish: canPublish !== undefined ? canPublish : true,
    canSubscribe: canSubscribe !== undefined ? canSubscribe : true,
  };

  at.addGrant(grant);

  if (metadata) {
    at.metadata = typeof metadata === 'string' ? metadata : JSON.stringify(metadata);
  }

  const token = await at.toJwt();
  return {
    token,
    roomName,
    participantName,
    serverUrl: LIVEKIT_SERVER_URL,
  };
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    hasDirectAuth,
  });
});

app.get('/api/livekit/rooms', async (req, res) => {
  try {
    if (!roomService) {
      return res.json({
        rooms: [],
        message: 'Room listing unavailable. Provide LIVEKIT_HOST along with API key & secret to enable.',
      });
    }

    const response = await roomService.listRooms();
    res.json({ rooms: response.rooms ?? [] });
  } catch (error) {
    console.error('Failed to list rooms', error);
    res.status(502).json({
      message: error instanceof Error ? error.message : 'Failed to list rooms',
    });
  }
});

app.post('/api/livekit/token', async (req, res) => {
  try {
    const parsed = requestSchema.parse(req.body ?? {});
    const defaults = buildDefaults();
    const payload = {
      roomName: parsed.roomName || defaults.roomName,
      participantName: parsed.participantName || defaults.participantName,
      metadata: parsed.metadata,
      canPublish: parsed.canPublish,
      canSubscribe: parsed.canSubscribe,
    };

    const tokenResponse = await createDirectToken(payload);
    res.json(tokenResponse);
  } catch (error) {
    console.error('Failed to create LiveKit token', error);
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: 'Invalid request body',
        issues: error.issues,
      });
    }
    res.status(500).json({
      message: error instanceof Error ? error.message : 'Failed to create token',
    });
  }
});

app.listen(PORT, () => {
  console.log(`LiveKit token server listening on port ${PORT}`);
});
