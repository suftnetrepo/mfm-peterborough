// Next.js brings its own React, where cache() exists. The installed one, used
// by the tests, does not have it. Import this before anything that needs it.
import React from 'react';

(React as { cache?: unknown }).cache ??= <T>(load: T) => load;
