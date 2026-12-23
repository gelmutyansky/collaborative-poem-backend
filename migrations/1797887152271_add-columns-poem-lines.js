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
    pgm.renameColumn('poem_lines', 'poemLine', 'poemLineStart');

    pgm.alterColumn('poem_lines', 'poemLineStart', {
        comment: 'Первая строка',
    });

    pgm.addColumn('poem_lines', {
        poemLineFinish: {
            type:    'text',
            comment: 'Вторая строка',
        },
    }, {
        ifNotExists: true,
    });
};

/**
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 * @param run {() => void | undefined}
 * @returns {Promise<void> | void}
 */
export const down = (pgm) => {
    pgm.dropColumn('poem_lines', 'poemLineFinish', {
        ifExists: true,
    });

    pgm.alterColumn('poem_lines', 'poemLineStart', {
        comment: 'Строка',
    });

    pgm.renameColumn('poem_lines', 'poemLineStart', 'poemLine');
};
