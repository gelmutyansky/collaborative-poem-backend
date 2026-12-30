import * as poemLines from '../../../handlers/poems/lines/handler.js';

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
            '/poems/lines/start/submit':    'poem line start submitted',
            '/poems/lines/start/unsubmit':  'poem line start unsubmitted',
            '/poems/lines/finish/submit':   'poem line finish submitted',
            '/poems/lines/finish/unsubmit': 'poem line finish unsubmitted',
        };

        const message = messages[url] || 'game status changed';

        fastify.wsSendAll(message, playerId);
    };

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
            onResponse,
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
            onResponse,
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
            onResponse,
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
            onResponse,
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

    fastify.get(
        '/dialog/all/:playerId',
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
