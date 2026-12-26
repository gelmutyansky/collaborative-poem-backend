import * as poemLines from '../../../handlers/poems/lines/handler.js';

/**
 * @param {import('fastify').FastifyInstance} fastify
 * */
export default async function(fastify) {
    fastify.post(
        '/start/submit',
        {
            schema: {
                body:     {
                    type:       'object',
                    properties: {
                        poemLine: {
                            type:      'string',
                            minLength: 1,
                        },
                    },
                    required:   [
                        'poemLine',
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
        },
        async (request, reply) => {
            const { statusCode, ...data } = await poemLines.submitPoemLineStart(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.post(
        '/start/unsubmit',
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
            const { statusCode, ...data } = await poemLines.unsubmitPoemLineStart(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.post(
        '/finish/submit',
        {
            schema: {
                body:     {
                    type:       'object',
                    properties: {
                        poemLine: {
                            type:      'string',
                            minLength: 1,
                        },
                    },
                    required:   [
                        'poemLine',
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
        },
        async (request, reply) => {
            const { statusCode, ...data } = await poemLines.submitPoemLineFinish(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.post(
        '/finish/unsubmit',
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
            const { statusCode, ...data } = await poemLines.unsubmitPoemLineFinish(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.get(
        '/dialog',
        {
            schema: {
                response: {
                    200:     {
                        type:       'object',
                        properties: {
                            message: {
                                type:       'object',
                                properties: {
                                    dialogMessages: {
                                        type:  'array',
                                        items: {
                                            type:       'object',
                                            properties: {
                                                sent:       { type: 'boolean' },
                                                text:       {
                                                    type:  'array',
                                                    items: { type: 'string' },
                                                },
                                                avatarText: {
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
            const { statusCode, ...data } = await poemLines.getDialogMessages(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );

    fastify.get(
        '/dialog/all',
        {
            schema: {
                response: {
                    200:     {
                        type:       'object',
                        properties: {
                            message: {
                                type:       'object',
                                properties: {
                                    dialogMessages: {
                                        type:  'array',
                                        items: {
                                            type:       'object',
                                            properties: {
                                                sent:       { type: 'boolean' },
                                                text:       {
                                                    type:  'array',
                                                    items: { type: 'string' },
                                                },
                                                playerName: { type: 'string' },
                                                avatarUrl:  {
                                                    type:     'string',
                                                    nullable: true,
                                                },
                                            },
                                        },
                                    },
                                    hiddenMessages: {
                                        type:  'array',
                                        items: {
                                            type:       'object',
                                            properties: {
                                                sent:       { type: 'boolean' },
                                                text:       {
                                                    type:  'array',
                                                    items: { type: 'string' },
                                                },
                                                playerName: { type: 'string' },
                                                avatarUrl:  {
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
            const { statusCode, ...data } = await poemLines.getDialogMessagesAll(request);
            return reply
                .status(statusCode)
                .send(data);
        },
    );
}
