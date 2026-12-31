import * as games from '../../handlers/games/handler.js';

/**
 * @param {import('fastify').FastifyInstance} fastify
 * */
export default async function(fastify) {
    const onResponse = (request, reply) => {
        const { statusCode } = reply;

        if (statusCode >= 299) {
            return;
        }

        const { routeOptions: { url } } = request;

        const messages = {
            '/games/start':   'game started',
            '/games/end':     'game ended',
            '/games/finish':  'game finished',
            '/games/restart': 'game restarted',
        };

        const message = messages[url] || 'game status changed';

        fastify.wsSendAll(message);
    };

    fastify.post(
        '/start',
        {
            schema: {
                body:     {
                    type:       'object',
                    properties: {
                        gameName:  {
                            type:      'string',
                            minLength: 1,
                        },
                        playerIds: {
                            type:     'array',
                            items:    { type: 'number' },
                            minItems: 2,
                        },
                    },
                    required:   [
                        'gameName',
                        'playerIds',
                    ],
                },
                response: {
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
            onResponse,
        },
        async (request, reply) => {
            const { statusCode, ...data } = await games.startGame(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.post(
        '/end',
        {
            schema: {
                response: {
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
            onResponse,
        },
        async (request, reply) => {
            const { statusCode, ...data } = await games.endGame();
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.get(
        '/status',
        {
            schema: {
                response: {
                    200:     {
                        type:       'object',
                        properties: {
                            message: {
                                type:       'object',
                                properties: {
                                    game:   {
                                        type:       'object',
                                        properties: {
                                            gameId:           { type: 'number' },
                                            gameName:         { type: 'string' },
                                            isFinished:       { type: 'boolean' },
                                            poemLinePosition: { type: 'number' },
                                        },
                                    },
                                    gamers: {
                                        type:  'array',
                                        items: {
                                            type:       'object',
                                            properties: {
                                                gamerId:                      { type: 'number' },
                                                playerId:                     { type: 'number' },
                                                playerName:                   { type: 'string' },
                                                isPoemLineStartSubmitted:     { type: 'boolean' },
                                                isPoemLineFinishSubmitted:    { type: 'boolean' },
                                                isPoemLineFinishSubmittedAll: { type: 'boolean' },
                                                avatarUrl:                    {
                                                    type:     'string',
                                                    nullable: true,
                                                },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
        },
        async (request, reply) => {
            const { statusCode, ...data } = await games.getGameStatus(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.post(
        '/finish',
        {
            schema: {
                response: {
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
            onResponse,
        },
        async (request, reply) => {
            const { statusCode, ...data } = await games.finishGame();
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.get(
        '/ws',
        {
            schema:    {
                response: {
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
            wsHandler: (socket, request) => {
                // socket.send(JSON.stringify({ message: 'success', playerId: null }));
            },
        },
        async (request, reply) => {
            return reply
                .status(200)
                .send({ message: 'success' });
        },
    );

    fastify.post(
        '/restart',
        {
            schema: {
                body:     {
                    type:       'object',
                    properties: {
                        gameId: {
                            type: 'number',
                        },
                    },
                    required:   [
                        'gameId',
                    ],
                },
                response: {
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
            onResponse,
        },
        async (request, reply) => {
            const { statusCode, ...data } = await games.restartGame(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.get(
        '/inactive',
        {
            schema: {
                response: {
                    200:     {
                        type:       'object',
                        properties: {
                            message: {
                                type:       'object',
                                properties: {
                                    games: {
                                        type:  'array',
                                        items: {
                                            type:       'object',
                                            properties: {
                                                gameId:     { type: 'number' },
                                                gameName:   { type: 'string' },
                                                createDate: { type: 'string' },
                                            },
                                        },
                                    },
                                },
                            },
                        },
                    },
                    default: {
                        type:       'object',
                        properties: {
                            message: { type: 'string' },
                        },
                    },
                },
            },
        },
        async (request, reply) => {
            const { statusCode, ...data } = await games.getInactiveGames();
            return reply
                .status(statusCode)
                .send(data);
        },
    );
}
