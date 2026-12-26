import * as db from '../../db/index.js';
import { errorHandler } from '../../helpers/functions.js';
import { getAvatarUrl, deleteFile } from '../../helpers/files.js';

/**
 * Подключение игрока к игре
 * @param { Object } body
 * @param { number } body.gamerId
 * @returns { Promise<{ message: string | { playerId: number }, statusCode: number }>}
 * */
async function connectGamer({ body }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = connectGamer.name;

    try {
        const {
            gamerId,
        } = body;

        const queryPlayer = `SELECT gamers."playerId"
                             FROM gamers
                                      INNER JOIN games ON gamers."gameId" = games."gameId"
                             WHERE games."isActive" IS TRUE
                               AND gamers."gamerId" = $1`;
        const paramsPlayer = [ gamerId ];
        const resPlayer = await db.query(queryPlayer, paramsPlayer);

        if (resPlayer.rows.length !== 1) {
            console.error(`${ funcName } Не получилось найти игрока для присоединения к текущей игре (paramsPlayer: ${ JSON.stringify(paramsPlayer) })`);
            return data;
        }

        const { playerId } = resPlayer.rows[0];

        data = {
            message:    {
                playerId: playerId,
            },
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

/**
 * Загрузка аватарки игроком
 * @param { Object } request
 * @param { Function } request.file
 * @param { Object } request.cookies
 * @param { number } request.cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function uploadAvatar(request) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = uploadAvatar.name;
    let hasTransaction = false;
    const client = await db.getClient();

    let avatarUrl;

    try {
        const {
            playerId,
        } = request.cookies;

        /** @type { fastifyMultipart.MultipartFile | undefined } **/
        const fileData = await request.file();

        if (!fileData) {
            data.message = 'no file uploaded';
            return fileData;
        }

        avatarUrl = await getAvatarUrl(fileData);

        await client.query('BEGIN');
        hasTransaction = true;

        const params = [ playerId, avatarUrl ];

        const queryUpdatePlayer = `UPDATE players
                                   SET "avatarUrl"  = $2,
                                       "updateDate" = NOW()
                                   WHERE "playerId" = $1`;
        const resUpdatePlayer = await client.query(queryUpdatePlayer, params);

        if (resUpdatePlayer.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить players (params: ${ JSON.stringify(params) })`);
            return data;
        }

        const queryUpdateGamer = `UPDATE gamers
                                  SET "avatarUrl"  = $2,
                                      "updateDate" = NOW()
                                  FROM games
                                  WHERE gamers."playerId" = $1
                                    AND games."isActive" IS TRUE
                                    AND gamers."gameId" = games."gameId"`;
        const resUpdateGamer = await client.query(queryUpdateGamer, params);

        if (resUpdateGamer.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить gamers (params: ${ JSON.stringify(params) })`);
            return data;
        }

        await client.query('COMMIT');
        hasTransaction = false;

        data = {
            message:    'success',
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }
    finally {
        if (hasTransaction) {
            await client.query('ROLLBACK');
        }

        client.release();

        if (data.statusCode !== 200 && avatarUrl) {
            await deleteFile(avatarUrl);
        }
    }

    return data;
}

export {
    connectGamer,
    uploadAvatar,
};
