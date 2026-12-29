import * as poems from '../../handlers/poems/handler.js';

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
            '/poems/continue': 'poem continued',
        };

        const message = messages[url] || 'game status changed';
        fastify.wsSendAll(message);
    };

    fastify.post(
        '/continue',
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
            const { statusCode, ...data } = await poems.continuePoem();
            return reply
                .status(statusCode)
                .send(data);
        },
    );
}
