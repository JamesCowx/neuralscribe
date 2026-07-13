import { exec } from 'child_process';
import { promisify } from 'util';
const execAsync = promisify(exec);
export async function generate(prompt: string, options?: { maxLength?: number; temperature?: number; topK?: number }): Promise<{ text: string; tokensGenerated: number; timeMs: number }> {
  const start = Date.now();
  const { stdout } = await execAsync('python3 src/model/generate.py --prompt ' + JSON.stringify(prompt) + ' --max-length ' + (options?.maxLength || 100) + ' --temperature ' + (options?.temperature || 0.7));
  const result = JSON.parse(stdout);
  return { text: result.text, tokensGenerated: result.tokens, timeMs: Date.now() - start };
}
export async function fineTune(dataset: { text: string }[], epochs: number = 3): Promise<{ modelPath: string; accuracy: number }> {
  const datasetPath = '/tmp/dataset-' + Date.now() + '.json';
  require('fs').writeFileSync(datasetPath, JSON.stringify(dataset));
  const { stdout } = await execAsync('python3 src/model/train.py --dataset ' + datasetPath + ' --epochs ' + epochs);
  return JSON.parse(stdout);
}
