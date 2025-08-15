import { mockLLM } from "./mock";
import { LLMAdapter } from "./types";

export class MockLLMAdapter implements LLMAdapter {
  public async generate(prompt: string): Promise<string> {
    return mockLLM.generate(prompt);
  }
}
