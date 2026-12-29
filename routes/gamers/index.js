import * as gamers from '../../handlers/gamers/handler.js';

/**
 * @param {import('fastify').FastifyInstance} fastify
 * */
export default async function(fastify) {
    const onResponse = (request, reply) => {
        const { statusCode } = reply;

        if (statusCode >= 299) {
            return;
        }

        const { routeOptions: { url }, cookies: { playerId } } = request;

        const messages = {
            '/gamers/avatar/upload': 'gamer avatar uploaded',
        };

        const message = messages[url] || 'game status changed';
        fastify.wsSendAll(message, playerId);
    };

    fastify.post(
        '/connect',
        {
            schema: {
                body:     {
                    type:       'object',
                    properties: {
                        gamerId: { type: 'number' },
                    },
                    required:   [
                        'gamerId',
                    ],
                },
                response: {
                    200:     {
                        type:       'object',
                        properties: {
                            message: {
                                type:       'object',
                                properties: {
                                    playerId: { type: 'number' },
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
            onResponse,
        },
        async (request, reply) => {
            const { statusCode, ...data } = await gamers.connectGamer(request);

            if (statusCode === 200) {
                reply.setCookie('playerId', `${ data.message.playerId }`, {
                    maxAge: 172800,
                    path:   '/',
                });
            }

            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.post(
        '/disconnect',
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
        },
        async (request, reply) => {
            return reply
                .clearCookie('playerId')
                .status(200)
                .send({
                    message: 'success',
                });
        },
        onResponse,
    );

    fastify.post(
        '/avatar/upload',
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
            const { statusCode, ...data } = await gamers.uploadAvatar(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );
}
