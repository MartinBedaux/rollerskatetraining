
import { ZxcvbnFactory } from '@zxcvbn-ts/core';

let zxcvbnPromise: Promise<ZxcvbnFactory> | undefined;

async function getZxcvbn(): Promise<ZxcvbnFactory> {
  if (!zxcvbnPromise) {
    zxcvbnPromise = Promise.all([
      import('@zxcvbn-ts/language-common'),
      import('@zxcvbn-ts/language-en'),
      import('@zxcvbn-ts/language-nl-be'),
    ]).then(([common, en, nl]) => {
      return new ZxcvbnFactory({
        dictionary: {
          ...common.dictionary,
          ...en.dictionary,
          ...nl.dictionary,
        },
        graphs: common.adjacencyGraphs,
        useLevenshteinDistance: true,
      });
    });
  }

  return zxcvbnPromise;
}

export async function calculatePasswordStrength(password: string) {
  if (!password) {
    return null;
  }

  const zxcvbn = await getZxcvbn();

  return zxcvbn.check(password);
}
