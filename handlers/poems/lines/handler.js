import * as db from '../../../db/index.js';
import { errorHandler } from '../../../helpers/functions.js';

/**
 * Отправка первой линии поэмы
 * @param { Object } body
 * @param { string } body.poemLine
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function submitPoemLineStart({ body, cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = submitPoemLineStart.name;

    try {
        const {
            poemLine,
        } = body;

        const {
            playerId,
        } = cookies;

        const queryUpdatePoemLine = `UPDATE poem_lines
                                     SET "poemLineStart" = $2,
                                         "updateDate"    = NOW()
                                     FROM games
                                              INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     WHERE gamers."playerId" = $1
                                       AND poem_lines."gamerId" = gamers."gamerId"
                                       AND poem_lines.position = games."poemLinePosition"
                                       AND poem_lines."poemLineStart" IS NULL
                                       AND poem_lines."poemLineFinish" IS NULL`;
        const paramsUpdatePoemLine = [ playerId, poemLine ];
        const resUpdatePoemLine = await db.query(queryUpdatePoemLine, paramsUpdatePoemLine);

        if (resUpdatePoemLine.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить первую строку в поэме (paramsUpdatePoemLine: ${ JSON.stringify(paramsUpdatePoemLine) })`);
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
 * Отмена первой линии поэмы
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function unsubmitPoemLineStart({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = unsubmitPoemLineStart.name;

    try {
        const {
            playerId,
        } = cookies;

        const queryUpdatePoemLine = `UPDATE poem_lines
                                     SET "poemLineStart" = NULL,
                                         "updateDate"    = NOW()
                                     FROM games
                                              INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     WHERE gamers."playerId" = $1
                                       AND poem_lines."gamerId" = gamers."gamerId"
                                       AND poem_lines.position = games."poemLinePosition"
                                       AND poem_lines."poemLineStart" IS NOT NULL
                                       AND poem_lines."poemLineFinish" IS NULL
                                       AND games."isFinished" IS FALSE`;
        const paramsUpdatePoemLine = [ playerId ];
        const resUpdatePoemLine = await db.query(queryUpdatePoemLine, paramsUpdatePoemLine);

        if (resUpdatePoemLine.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить вторую строку в поэме (paramsUpdatePoemLine: ${ JSON.stringify(paramsUpdatePoemLine) })`);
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
 * Отправка первой линии поэмы
 * @param { Object } body
 * @param { string } body.poemLine
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function submitPoemLineFinish({ body, cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = submitPoemLineFinish.name;

    try {
        const {
            poemLine,
        } = body;

        const {
            playerId,
        } = cookies;

        const queryUpdatePoemLine = `UPDATE poem_lines
                                     SET "poemLineFinish" = $2,
                                         "updateDate"     = NOW()
                                     FROM games
                                              INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     WHERE gamers."playerId" = $1
                                       AND poem_lines."gamerId" = gamers."gamerId"
                                       AND poem_lines.position = games."poemLinePosition"
                                       AND poem_lines."poemLineStart" IS NOT NULL
                                       AND poem_lines."poemLineFinish" IS NULL`;
        const paramsUpdatePoemLine = [ playerId, poemLine ];
        const resUpdatePoemLine = await db.query(queryUpdatePoemLine, paramsUpdatePoemLine);

        if (resUpdatePoemLine.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить первую строку в поэме (paramsUpdatePoemLine: ${ JSON.stringify(paramsUpdatePoemLine) })`);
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
 * Отмена второй линии поэмы
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string, statusCode: number }>}
 * */
async function unsubmitPoemLineFinish({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = unsubmitPoemLineStart.name;

    try {
        const {
            playerId,
        } = cookies;

        const queryUpdatePoemLine = `UPDATE poem_lines
                                     SET "poemLineFinish" = NULL,
                                         "updateDate"     = NOW()
                                     FROM games
                                              INNER JOIN gamers ON games."gameId" = gamers."gameId"
                                     WHERE gamers."playerId" = $1
                                       AND poem_lines."gamerId" = gamers."gamerId"
                                       AND poem_lines.position = games."poemLinePosition"
                                       AND poem_lines."poemLineStart" IS NOT NULL
                                       AND poem_lines."poemLineFinish" IS NOT NULL
                                       AND games."isFinished" IS FALSE`;
        const paramsUpdatePoemLine = [ playerId ];
        const resUpdatePoemLine = await db.query(queryUpdatePoemLine, paramsUpdatePoemLine);

        if (resUpdatePoemLine.rowCount !== 1) {
            console.error(`${ funcName }: Не получилось обновить вторую строку в поэме (paramsUpdatePoemLine: ${ JSON.stringify(paramsUpdatePoemLine) })`);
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
 * Отображение поэмы в виде сообщений во время написания
 * @param { Object } cookies
 * @param { string } cookies.playerId
 * @returns { Promise<{ message: string | { dialogMessages: { sent: boolean, text: string[], avatarText: string | null }[], statusCode: number } }>}
 * */
async function getDialogMessages({ cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getDialogMessages.name;

    try {
        const {
            playerId,
        } = cookies;

        const dialogMessages = [];

        const queryCurrentPoem = `SELECT games."poemLinePosition"             AS "poemLinePosition",
                                         poem_lines_previous."poemLineFinish" AS "previousPoemLineFinish",
                                         poem_lines_current."poemLineStart"   AS "currentPoemLineStart",
                                         poem_lines_current."poemLineFinish"  AS "currentPoemLineFinish"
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

        const {
            poemLinePosition,
            previousPoemLineFinish,
            currentPoemLineStart,
            currentPoemLineFinish,
        } = resCurrentPoemLine.rows[0];

        for (let i = 1; i < poemLinePosition; i++) {
            const textStart = '(скрыто)';
            let textFinish = textStart;
            const avatarText = `#${ i }`;

            if (i === poemLinePosition - 1) {
                textFinish = previousPoemLineFinish;
            }

            dialogMessages.push({
                sent:       false,
                text:       [ textStart, textFinish ],
                avatarText: avatarText,
            });
        }

        if (currentPoemLineStart) {
            const text = [ currentPoemLineStart ];

            if (currentPoemLineFinish) {
                text.push(currentPoemLineFinish);
            }

            dialogMessages.push({
                sent:       true,
                text:       text,
                avatarText: null,
            });
        }

        data = {
            message:    {
                dialogMessages: dialogMessages,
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
 * Отображение цельной поэмы в виде сообщений после окончания написания
 * @param { Object } params
 * @param { string? } params.playerId
 * @param { Object } cookies
 * @param { string? } cookies.playerId
 * @returns { Promise<{ message: string | { dialogMessages: { sent: boolean, text: string[], playerName: string, avatarUrl: string | null }[], hiddenMessages: { sent: boolean, text: string[], playerName: string, avatarUrl: string | null }[] }, statusCode: number }>}
 * */
async function getDialogMessagesAll({ params, cookies }) {
    let data = {
        message:    'error',
        statusCode: 500,
    };

    const funcName = getDialogMessagesAll.name;

    try {
        const playerId = cookies?.playerId || params?.playerId;

        if (!playerId) {
            data.message = 'no player id'
            return data;
        }

        const dialogMessages = [];
        const hiddenMessages = [];

        const queryLines = `SELECT poem_lines."poemLineStart"  AS "poemLineStart",
                                   poem_lines."poemLineFinish" AS "poemLineFinish",
                                   poem_lines."position"       AS "position",
                                   players."playerName"        AS "playerName",
                                   players."playerId"          AS "playerId",
                                   collaborators."avatarUrl"   AS "avatarUrl"
                            FROM games
                                     INNER JOIN gamers author ON games."gameId" = author."gameId"
                                     INNER JOIN poems ON games."gameId" = poems."gameId" AND
                                                         author."gamerId" = poems."gamerIdCreator"
                                     INNER JOIN poem_lines ON poems."poemId" = poem_lines."poemId"
                                     INNER JOIN gamers collaborators ON poem_lines."gamerId" = collaborators."gamerId"
                                     INNER JOIN players ON collaborators."playerId" = players."playerId"
                            WHERE games."isActive" IS TRUE
                              AND author."playerId" = $1
                            ORDER BY poem_lines.position;`;
        const paramsLines = [ playerId ];
        const resLines = await db.query(queryLines, paramsLines);

        if (resLines.rows.length <= 0) {
            console.error(`${ funcName } Не получены строки поэмы (paramsLines: ${ JSON.stringify(paramsLines) })`);
            return data;
        }

        for (const line of resLines.rows) {
            const {
                poemLineStart,
                poemLineFinish,
                playerName,
                avatarUrl,
            } = line;

            const sent = +line.playerId === +playerId;

            const dialogMessage = {
                sent:       sent,
                text:       [ poemLineStart, poemLineFinish ],
                playerName: playerName,
                avatarUrl:  avatarUrl,
            };

            dialogMessages.push(dialogMessage);

            if (sent) {
                hiddenMessages.push(dialogMessage);
            }
            else {
                if (hiddenMessages.length > 1) {
                    hiddenMessages[1].text.push(...dialogMessage.text);
                }
                else {
                    hiddenMessages.push({
                        sent:       sent,
                        text:       [ ...dialogMessage.text ],
                        playerName: '',
                        avatarUrl:  '',
                    });
                }
            }
        }

        data = {
            message:    {
                dialogMessages: dialogMessages,
                hiddenMessages: hiddenMessages,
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
    submitPoemLineStart,
    unsubmitPoemLineStart,
    submitPoemLineFinish,
    unsubmitPoemLineFinish,
    getDialogMessages,
    getDialogMessagesAll,
};
