/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Calculates the two verification digits for a 9-digit CPF string.
 * @param base9 The first 9 digits of the CPF.
 * @returns An object containing the two calculated digits and the full CPF.
 */
export function completeCPF(base9: string): { digit1: number; digit2: number; full: string } {
  // Sanitize input: take only the first 9 digits found
  const digits = base9.replace(/\D/g, '').substring(0, 9);
  
  if (digits.length !== 9) {
    throw new Error('CPF base must have exactly 9 digits');
  }

  const numDigits = digits.split('').map(Number);

  // 1st digit calculation
  let sum1 = 0;
  for (let i = 0; i < 9; i++) {
    sum1 += numDigits[i] * (10 - i);
  }
  let rev1 = (sum1 * 10) % 11;
  if (rev1 === 10 || rev1 === 11) rev1 = 0;

  // 2nd digit calculation
  let sum2 = 0;
  for (let i = 0; i < 9; i++) {
    sum2 += numDigits[i] * (11 - i);
  }
  sum2 += rev1 * 2;
  let rev2 = (sum2 * 10) % 11;
  if (rev2 === 10 || rev2 === 11) rev2 = 0;

  return {
    digit1: rev1,
    digit2: rev2,
    full: `${digits}${rev1}${rev2}`
  };
}

/**
 * Formats a 11-digit CPF string with dots and hyphen.
 * @param cpf 11-digit string
 */
export function formatCPF(cpf: string): string {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}
