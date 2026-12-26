import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createWriteStream } from 'fs';
import { randomUUID } from 'node:crypto';
import { ensureDir, remove } from 'fs-extra';

const __dirname = import.meta.dirname;

/**
 * @param { fastifyMultipart.MultipartFile } fileData
 * @returns { Promise<string>}
 * */
export async function getAvatarUrl(fileData) {
    const folderArray = [ 'public', 'avatars' ];
    const avatarFolder = path.join(__dirname, '..', ...folderArray);
    await ensureDir(avatarFolder);
    const fileName = randomUUID();
    const fileArray = [ ...folderArray, fileName ];
    const avatarFileUrl = path.join(__dirname, '..', ...fileArray);
    await pipeline(fileData.file, createWriteStream(avatarFileUrl));
    return `/${ fileArray.join('/') }`;
}

export async function deleteFile(url) {
    try {
        await remove(url);
        console.log(`deleted ${ url }`);
    }
    catch (e) {
        console.error(e);
    }
}
