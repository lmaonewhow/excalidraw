export const mockLLM = {
  generate: async (prompt: string): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(`This is a mock response to your prompt: "${prompt}"`);
      }, 500);
    });
  },
};
