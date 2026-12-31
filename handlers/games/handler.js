import * as db from '../../db/index.js';
import { errorHandler } from '../../helpers/functions.js';

/**
 * Начало игры
 * @param { Object } body
 * @param { string } body.gameName
 * @param { number[] } body.playerIds
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function startGame({ body }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = startGame.name;
    const client = await db.getClient();
    let hasTransaction = false;

    try {
        const queryCheckExistingGame = `SELECT
                                        FROM games
                                        WHERE "isActive" IS TRUE`;
        const resCheckExistingGame = await client.query(queryCheckExistingGame);

        if (resCheckExistingGame.rows.length !== 0) {
            data = {
                message:    'game active',
                statusCode: 503,
            };
            return data;
        }

        const {
            gameName,
            playerIds,
        } = body;

        await client.query('BEGIN');
        hasTransaction = true;

        const queryInsertGame = `INSERT INTO games ("gameName", "isActive")
                                 VALUES ($1, TRUE)
                                 RETURNING "gameId"`;
        const resInsertGame = await client.query(queryInsertGame, [ gameName ]);

        if (resInsertGame.rowCount !== 1 || resInsertGame.rows.length !== 1) {
            console.error(`${ funcName }: Игра не добавлена (gameName: ${ gameName })`);
            return data;
        }

        const { gameId } = resInsertGame.rows[0];

        const queryInsertGamers = `INSERT INTO gamers ("gameId", "playerId", "avatarUrl")
                                   SELECT $1          AS "gameId",
                                          "playerId"  AS "playerId",
                                          "avatarUrl" AS "avatarUrl"
                                   FROM players
                                   WHERE players."playerId" = ANY ($2)`;
        const paramsInsertGamers = [ gameId, playerIds ];
        const resInsertGamers = await client.query(queryInsertGamers, paramsInsertGamers);

        if (resInsertGamers.rowCount !== playerIds.length) {
            console.error(`${ funcName }: Не добавлены игроки (paramsInsertGamers: ${ JSON.stringify(paramsInsertGamers) }, resInsertGamers.rowCount: ${ resInsertGamers.rowCount }, playerIds.length: ${ playerIds.length })`);
            return data;
        }

        await client.query('COMMIT');
        hasTransaction = false;

        data = {
            message:    'success',
            statusCode: 201,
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
    }

    return data;
}

/**
 * Завершение игры
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function endGame() {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = endGame.name;

    try {
        const queryUpdateGame = `UPDATE games
                                 SET "isActive"   = FALSE,
                                     "updateDate" = NOW()
                                 WHERE "isActive" IS TRUE`;
        const resUpdateGame = await db.query(queryUpdateGame);

        if (resUpdateGame.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось закончить игру`);
            return data;
        }

        data = {
            message:    'success',
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

/**
 * Получение статуса игры
 * @param { Object } cookies
 * @param { string? } cookies.playerId
 * @returns { Promise<{ message: string | { game: { gameId: number, gameName: string, isFinished: boolean, poemLinePosition: number }, gamers: { gamerId: number, playerId: number, playerName: string, isPoemLineStartSubmitted: boolean, isPoemLineFinishSubmitted: boolean, isPoemLineFinishSubmittedAll: boolean, avatarUrl: string | null }[] }, statusCode: number }>}
 * */
async function getGameStatus({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getGameStatus.name;

    try {
        const {
            playerId = null,
        } = cookies;

        const queryGame = `SELECT "gameId"           AS "gameId",
                                  "gameName"         AS "gameName",
                                  "isFinished"       AS "isFinished",
                                  "poemLinePosition" AS "poemLinePosition"
                           FROM games
                           WHERE "isActive" IS TRUE`;
        const resGame = await db.query(queryGame);

        if (resGame.rows.length === 0) {
            data = {
                message:    'game not active',
                statusCode: 503,
            };
            return data;
        }
        else if (resGame.rows.length > 1) {
            data.message = 'many game active';
            return data;
        }

        const game = resGame.rows[0];

        const queryGamers = `SELECT gamers."gamerId"                                          AS "gamerId",
                                    gamers."playerId"                                         AS "playerId",
                                    players."playerName"                                      AS "playerName",
                                    poem_lines."poemLineStart" IS NOT NULL                    AS "isPoemLineStartSubmitted",
                                    poem_lines."poemLineFinish" IS NOT NULL                   AS "isPoemLineFinishSubmitted",
                                    BOOL_AND(poem_lines."poemLineFinish" IS NOT NULL) OVER () AS "isPoemLineFinishSubmittedAll",
                                    gamers."avatarUrl"                                        AS "avatarUrl"
                             FROM games
                                      INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                      INNER JOIN players ON gamers."playerId" = players."playerId"
                                      LEFT JOIN poems ON gamers."gamerId" = poems."gamerIdCreator"
                                      LEFT JOIN poem_lines ON gamers."gamerId" = poem_lines."gamerId"
                                 AND poem_lines.position = games."poemLinePosition"
                             WHERE games."isActive" IS TRUE
                               AND ($1::integer IS NULL OR gamers."playerId" = $1)
                             ORDER BY players."playerName"`;
        const resGamers = await db.query(queryGamers, [ playerId ]);

        const gamers = resGamers.rows;

        data = {
            message:    {
                game:   game,
                gamers: gamers,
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
 * Окончание игры
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function finishGame() {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = finishGame.name;

    try {
        const queryCheckPoems = `SELECT BOOL_AND(poem_lines."poemLineFinish" IS NOT NULL) AS "arePoemsFinished"
                                 FROM poem_lines
                                          INNER JOIN poems ON poem_lines."poemId" = poems."poemId"
                                          INNER JOIN games ON poems."gameId" = games."gameId"
                                 WHERE games."isActive" IS TRUE`;
        const resCheckPoems = await db.query(queryCheckPoems);

        if (resCheckPoems.rows.length !== 1) {
            console.error(`${ funcName }: Не получен статус поэм`);
            return data;
        }

        const { arePoemsFinished } = resCheckPoems.rows[0];

        if (!arePoemsFinished) {
            console.error(`${ funcName }: Поэмы не завершены`);
            data = {
                message:    'poems not finished',
                statusCode: 503,
            };
            return data;
        }

        const queryUpdateGame = `UPDATE games
                                 SET "isFinished" = TRUE,
                                     "updateDate" = NOW()
                                 WHERE "isActive" IS TRUE`;
        const resUpdateGame = await db.query(queryUpdateGame);

        if (resUpdateGame.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось завершить игру`);
            return data;
        }

        data = {
            message:    'success',
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

/**
 * Перезапуск игры (для архива игр)
 * @param { Object } body
 * @param { number } body.gameId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function restartGame({ body }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = restartGame.name;

    try {
        const {
            gameId,
        } = body;

        const queryCheckExistingGame = `SELECT
                                        FROM games
                                        WHERE "isActive" IS TRUE`;
        const resCheckExistingGame = await db.query(queryCheckExistingGame);

        if (resCheckExistingGame.rows.length !== 0) {
            data = {
                message:    'game active',
                statusCode: 503,
            };
            return data;
        }

        const queryUpdateGame = `UPDATE games
                                 SET "isActive"   = TRUE,
                                     "updateDate" = NOW()
                                 WHERE "gameId" = $1
                                   AND "isActive" IS FALSE`;
        const paramsUpdateGame = [ gameId ];
        const resUpdateGame = await db.query(queryUpdateGame, paramsUpdateGame);

        if (resUpdateGame.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось возобновить игру (paramsUpdateGame: ${ JSON.stringify(paramsUpdateGame) })`);
            return data;
        }

        data = {
            message:    'success',
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

/**
 * Получение списка неактивных игр (архивных)
 * @returns { Promise<{ message: string | { games: { gameId: number, gameName: string, createDate: string }[] }, statusCode: number }>}
 * */
async function getInactiveGames() {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getInactiveGames.name;

    try {
        const queryInactiveGames = `SELECT "gameId",
                                           "gameName",
                                           "createDate"
                                    FROM games
                                    WHERE "isActive" IS FALSE
                                    ORDER BY "createDate" DESC`;
        const resInactiveGames = await db.query(queryInactiveGames);

        data = {
            message:    {
                games: resInactiveGames.rows,
            },
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

export {
    startGame,
    endGame,
    getGameStatus,
    finishGame,
    restartGame,
    getInactiveGames,
};
