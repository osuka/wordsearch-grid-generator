import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('CLI argument parsing', () => {
  let originalArgv: string[];
  let exitSpy: ReturnType<typeof vi.spyOn>;
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>;
  let consoleLogSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    originalArgv = process.argv;
    exitSpy = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    process.argv = originalArgv;
    exitSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    consoleLogSpy.mockRestore();
    vi.resetModules();
  });

  it('should parse seed parameter', async () => {
    process.argv = ['node', 'script.js', '--seed', 'test123'];
    const { parseArgs } = await import('../cli.js');
    const config = parseArgs();

    expect(config.seedString).toBe('test123');
  });

  it('should parse langs parameter', async () => {
    process.argv = ['node', 'script.js', '--seed', 'test', '--langs', 'EN,ES,FR'];
    const { parseArgs } = await import('../cli.js');
    const config = parseArgs();

    expect(config.langs).toEqual(['EN', 'ES', 'FR']);
  });

  it('should parse numeric parameters', async () => {
    process.argv = [
      'node', 'script.js',
      '--seed', 'test',
      '--min-rows', '5',
      '--max-cols', '20',
      '--levels', '100',
      '--min-length', '6',
    ];
    const { parseArgs } = await import('../cli.js');
    const config = parseArgs();

    expect(config.minRows).toBe(5);
    expect(config.maxCols).toBe(20);
    expect(config.desiredLevels).toBe(100);
    expect(config.minLength).toBe(6);
  });

  it('should parse easy-ratio parameter', async () => {
    process.argv = ['node', 'script.js', '--seed', 'test', '--easy-ratio', '0.5'];
    const { parseArgs } = await import('../cli.js');
    const config = parseArgs();

    expect(config.easyRatio).toBe(0.5);
  });

  it('should use default values when not specified', async () => {
    process.argv = ['node', 'script.js', '--seed', 'test'];
    const { parseArgs } = await import('../cli.js');
    const config = parseArgs();

    expect(config.langs).toEqual(['EN', 'ES']);
    expect(config.minRows).toBe(4);
    expect(config.minCols).toBe(4);
    expect(config.maxRows).toBe(16);
    expect(config.maxCols).toBe(12);
    expect(config.desiredLevels).toBe(6000);
    expect(config.minLength).toBe(4);
    expect(config.easyRatio).toBe(0.7);
  });

  it('should exit when seed is missing', async () => {
    process.argv = ['node', 'script.js'];
    const { parseArgs } = await import('../cli.js');
    parseArgs();

    expect(exitSpy).toHaveBeenCalledWith(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error: --seed <string> is required');
  });

  it('should exit with help message', async () => {
    process.argv = ['node', 'script.js', '--help'];
    const { parseArgs } = await import('../cli.js');
    parseArgs();

    expect(exitSpy).toHaveBeenCalledWith(0);
    expect(consoleLogSpy).toHaveBeenCalled();
  });
});
