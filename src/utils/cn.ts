import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** 合并 className：条件类 + tailwind-merge 去重（后写覆盖先写）。 */
export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
