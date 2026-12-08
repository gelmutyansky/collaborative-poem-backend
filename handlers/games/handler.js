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

        const queryInsertGamers = `INSERT INTO gamers ("gameId", "playerId")
                                   VALUES (${ playerIds
                                       .map((playerId, index) => `$1, $${ index + 2 }`)
                                       .join('), (') })`;
        const paramsInsertGamers = [ gameId, ...playerIds ];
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
 * @returns { Promise<{ message: string | { game: { gameId: number, gameName: string, isFinished: boolean, poemLinePosition: number }, gamers: { gamerId: number, playerId: number, playerName: string, isPoemLineSubmitted: boolean, isPoemReadable: boolean }[] }, statusCode: number }>}
 * */
async function getGameStatus({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getGameStatus.name;

    try {
        const {
            playerId,
        } = cookies;

        const queryGame = `SELECT games."gameId",
                                  games."gameName",
                                  games."isFinished",
                                  games."poemLinePosition"
                           FROM games
                           WHERE games."isActive" IS TRUE`;
        const resGame = await db.query(queryGame);

        if (resGame.rows.length === 0) {
            data = {
                message:    'game not active',
                statusCode: 503,
            };
            return data;
        }

        if (resGame.rows.length > 1) {
            console.error(`${ funcName }: Больше одной активной игры (resGame.rows.length: ${ resGame.rows.length })`);
            return data;
        }

        const {
            gameId,
            gameName,
            isFinished,
            poemLinePosition,
        } = resGame.rows[0];

        let resGamers;

        if (playerId) {
            const queryGamers = `SELECT gamers."gamerId"                         AS "gamerId",
                                        gamers."playerId"                        AS "playerId",
                                        players."playerName"                     AS "playerName",
                                        poem_lines."poemLine" IS NOT NULL        AS "isPoemLineSubmitted",
                                        CASE
                                            WHEN poem_lines."poemLine" IS NOT NULL
                                                THEN poem_lines."updateDate" END AS "poemLineUpdateDate",
                                        poems."isReadable"                       AS "isPoemReadable"
                                 FROM gamers
                                          INNER JOIN players ON gamers."playerId" = players."playerId"
                                          LEFT JOIN poems ON gamers."gamerId" = poems."gamerIdCreator"
                                          LEFT JOIN poem_lines ON gamers."gamerId" = poem_lines."gamerId"
                                     AND poem_lines.position = $3
                                 WHERE gamers."gameId" = $1
                                   AND gamers."playerId" = $2`;
            const paramsGamers = [ gameId, playerId, poemLinePosition ];
            resGamers = await db.query(queryGamers, paramsGamers);
        }
        else {
            const queryGamers = `SELECT gamers."gamerId"                         AS "gamerId",
                                        gamers."playerId"                        AS "playerId",
                                        players."playerName"                     AS "playerName",
                                        poem_lines."poemLine" IS NOT NULL        AS "isPoemLineSubmitted",
                                        CASE
                                            WHEN poem_lines."poemLine" IS NOT NULL
                                                THEN poem_lines."updateDate" END AS "poemLineUpdateDate",
                                        poems."isReadable"                       AS "isPoemReadable"
                                 FROM gamers
                                          INNER JOIN players ON gamers."playerId" = players."playerId"
                                          LEFT JOIN poems ON gamers."gamerId" = poems."gamerIdCreator"
                                          LEFT JOIN poem_lines ON gamers."gamerId" = poem_lines."gamerId"
                                     AND poem_lines.position = $2
                                 WHERE gamers."gameId" = $1
                                 ORDER BY players."playerName"`;
            const paramsGamers = [ gameId, poemLinePosition ];
            resGamers = await db.query(queryGamers, paramsGamers);
        }

        data = {
            message:    {
                game:   {
                    gameId,
                    gameName,
                    isFinished,
                    poemLinePosition,
                },
                gamers: resGamers.rows,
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
        const queryCheckPoems = `SELECT BOOL_AND(poem_lines."poemLine" IS NOT NULL) AS "arePoemsFinished"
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

export {
    startGame,
    endGame,
    getGameStatus,
    finishGame,
};
