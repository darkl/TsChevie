import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { repository } from './package-consumer.ts';

/** Copy the type-checked live-parity programs and their validated JSON helpers. */
export async function copyParityPrograms(consumer: string): Promise<void> {
  await cp(join(repository, 'test/parity'), join(consumer, 'test/parity'), { recursive: true });
  await cp(join(repository, 'test/fixtures'), join(consumer, 'test/fixtures'), { recursive: true });
}
