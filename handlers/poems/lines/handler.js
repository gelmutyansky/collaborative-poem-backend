import * as db from '../../../db/index.js';
import { errorHandler } from '../../../helpers/functions.js';

/**
 * Отправка линии поэмы
 * @param { Object } body
 * @param { string } body.poemLine
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function submitPoemLine({ body, cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = submitPoemLine.name;

    try {
        const {
            poemLine,
        } = body;

        const {
            playerId,
        } = cookies;

        const queryUpdatePoemLine = `UPDATE poem_lines
                                     SET "poemLine"   = $2,
                                         "updateDate" = NOW()
                                     FROM games
                                              INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     WHERE gamers."playerId" = $1
                                       AND poem_lines."gamerId" = gamers."gamerId"
                                       AND poem_lines.position = games."poemLinePosition"
                                       AND poem_lines."poemLine" IS NULL`;
        const paramsUpdatePoemLine = [ playerId, poemLine ];
        const resUpdatePoemLine = await db.query(queryUpdatePoemLine, paramsUpdatePoemLine);

        if (resUpdatePoemLine.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить строку в поэме (paramsUpdatePoemLine: ${ JSON.stringify(paramsUpdatePoemLine) })`);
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
 * Отмена линии поэмы
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function unsubmitPoemLine({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = unsubmitPoemLine.name;

    try {
        const {
            playerId,
        } = cookies;

        const queryUpdatePoemLine = `UPDATE poem_lines
                                     SET "poemLine"   = NULL,
                                         "updateDate" = NOW()
                                     FROM games
                                              INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     WHERE gamers."playerId" = $1
                                       AND poem_lines."gamerId" = gamers."gamerId"
                                       AND poem_lines.position = games."poemLinePosition"
                                       AND poem_lines."poemLine" IS NOT NULL
                                       AND games."isFinished" IS FALSE`;
        const paramsUpdatePoemLine = [ playerId ];
        const resUpdatePoemLine = await db.query(queryUpdatePoemLine, paramsUpdatePoemLine);

        if (resUpdatePoemLine.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить строку в поэме (paramsUpdatePoemLine: ${ JSON.stringify(paramsUpdatePoemLine) })`);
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
 * Получение строк текущей поэмы
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string | { previousPoemLine: string | null, currentPoemLine: string | null }, statusCode: number }> }
 * */
async function getCurrentPoem({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getCurrentPoem.name;

    try {
        const {
            playerId,
        } = cookies;

        const queryCurrentPoem = `SELECT poem_lines_previous."poemLine" AS "previousPoemLine",
                                         poem_lines_current."poemLine"  AS "currentPoemLine"
                                  FROM games
                                           INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                           INNER JOIN poems ON games."gameId" = poems."gameId"
                                           INNER JOIN poem_lines poem_lines_current
                                                      ON poems."poemId" = poem_lines_current."poemId" AND
                                                         poem_lines_current.position = games."poemLinePosition"
                                           LEFT JOIN poem_lines poem_lines_previous
                                                     ON poem_lines_current."poemId" = poem_lines_previous."poemId" AND
                                                        poem_lines_previous.position = games."poemLinePosition" - 1
                                  WHERE games."isActive" IS TRUE
                                    AND gamers."playerId" = $1
                                    AND poem_lines_current."gamerId" = gamers."gamerId"`;
        const paramsCurrentPoem = [ playerId ];
        const resCurrentPoemLine = await db.query(queryCurrentPoem, paramsCurrentPoem);

        if (resCurrentPoemLine.rows.length !== 1) {
            console.error(`${ funcName }: Текущая поэма не найдена (paramsCurrentPoem: ${ JSON.stringify(paramsCurrentPoem) })`);
            return data;
        }

        data = {
            message:    resCurrentPoemLine.rows[0],
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

/**
 * Получение цельной поэмы
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string | { poemLine: string, position: number, playerName: string }[], statusCode: number }>}
 * */
async function getAllPoemLines({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getAllPoemLines.name;

    try {
        const {
            playerId,
        } = cookies;

        const queryLines = `SELECT poem_lines."poemLine" AS "poemLine",
                                   poem_lines."position" AS "position",
                                   players."playerName"  AS "playerName"
                            FROM games
                                     INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     INNER JOIN poems ON games."gameId" = poems."poemId"
                                     INNER JOIN poem_lines on poems."poemId" = poem_lines."poemId"
                                     INNER JOIN gamers ON poem_lines."gamerId" = gamers."gamerId"
                                     INNER JOIN players ON gamers."playerId" = players."playerId"
                            WHERE games."isActive" IS TRUE
                              AND poems."isReadable" IS TRUE
                              AND gamers."playerId" = $1
                              AND poems."gamerIdCreator" = gamers."gamerId"
                            ORDER BY poem_lines.position`;
        const paramsLines = [ playerId ];
        const resLines = await db.query(queryLines, paramsLines);

        if (resLines.rows.length <= 0) {
            console.error(`${ funcName } Не получены строки поэмы (paramsLines: ${ JSON.stringify(paramsLines) })`);
            return data;
        }

        data = {
            message:    resLines.rows,
            statusCode: 200,
        };
    }
    catch (e) {
        data = errorHandler(e, funcName);
    }

    return data;
}

export {
    submitPoemLine,
    unsubmitPoemLine,
    getCurrentPoem,
    getAllPoemLines,
};
