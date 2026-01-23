import { customAlphabet } from 'nanoid';
import { alphanumeric } from 'nanoid-dictionary';

//
//

/**
 * nanoid() with custom char set: all the lowercase, uppercase characters and numbers from 0 to 9,
 * does not include any symbols or special characters.
 */
export const appNanoId = customAlphabet(alphanumeric);
