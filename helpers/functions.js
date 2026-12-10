import _ from 'underscore';

/**
 * Обработка ошибки
 * @param { Error } e
 * @param { string } funcName
 * @returns { { message: string, statusCode: number } }
 * */
export function errorHandler(e, funcName) {
    console.error(`${ funcName }: ERROR`);
    console.error(e.message);
    console.error(e.stack);

    return {
        message:    'ERROR',
        statusCode: 500,
    };
}

/**
 * @param { { poemId: number, gamerIdCreator: number, order: []? }[] } poems
 * @returns { { poemId: number, gamerIdCreator: number, order: number[] }[] }
 * */
export function attachPoemOrder(poems) {
    const gamerIds = poems.map(poem => poem.gamerIdCreator);

    const orders = [];

    let rerun = false;
    let tries = 0;

    do {
        rerun = false;

        for (const gamerId of gamerIds) {
            const orderLength = orders.push([ gamerId ]);

            let remainingGamerIds = _.without(gamerIds, gamerId);

            for (let i = 1; i < gamerIds.length; i++) {
                let gamerIdsOptions = [ ...remainingGamerIds ];

                for (const [ orderIndex, order ] of orders.entries()) {
                    if (orderIndex + 1 === orderLength) {
                        break;
                    }

                    gamerIdsOptions = _.without(gamerIdsOptions, order[i]);
                }

                if (gamerIdsOptions.length === 0) {
                    rerun = true;
                    break;
                }

                const gamerIdRandom = _.sample(gamerIdsOptions);

                orders[orderLength - 1].push(gamerIdRandom);
                remainingGamerIds = _.without(remainingGamerIds, gamerIdRandom);
            }

            if (rerun) {
                orders.length = 0;
                tries++;
                break;
            }
        }
    }
    while (rerun);

    console.log(`Попыток создать порядок поэм: ${ tries }`);

    for (const [index, order] of orders.entries()) {
        poems[index].order = order;
    }

    return poems;
}
