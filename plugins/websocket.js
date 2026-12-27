import fp from 'fastify-plugin';
import fastifyWebsocket from '@fastify/websocket';

export default fp(async (fastify) => {
    await fastify.register(fastifyWebsocket);

    fastify.decorate('wsSendAll', function (message, playerId = null) {
        const server = this.websocketServer;
        message = JSON.stringify({ message, playerId });

        for (const socket of server.clients) {
            socket.send(message);
        }
    })
});
