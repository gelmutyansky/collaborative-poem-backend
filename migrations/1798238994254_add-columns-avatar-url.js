/**
 * @type {import('node-pg-migrate').ColumnDefinitions | undefined}
 */
export const shorthands = undefined;

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const up = (pgm) => {
    pgm.addColumn('players', {
        avatarUrl: {
            type:    'text',
            comment: 'Ссылка на автарку',
        },
    }, {
        ifNotExists: true,
    });

    pgm.addColumn('gamers', {
        avatarUrl: {
            type:    'text',
            comment: 'Ссылка на автарку',
        },
    }, {
        ifNotExists: true,
    })
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
    pgm.dropColumn('players', 'avatarUrl', {
        ifExists: true,
    });

    pgm.dropColumn('gamers', 'avatarUrl', {
        ifExists: true,
    });
};
