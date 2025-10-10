/**
 * Formatiert Betrag als Währung mit 2 Nachkommastellen
 * @param value Der zu formatierende Betrag
 * @returns Formatierter String mit 2 Nachkommastellen und Komma als Dezimaltrennzeichen
 * @example formatCurrency(25) => "25,00€"
 * @example formatCurrency(15.5) => "15,50€"
 * @example formatCurrency(100.99) => "100,99€"
 */
export function formatCurrency(value: number): string {
  return `${value.toFixed(2).replace('.', ',')}€`;
}

/**
 * Formatiert mehrere Beträge als Gesamtwert
 * @param quantity Anzahl der Preise
 * @param value Einzelwert
 * @returns Formatierter String mit Gesamtwert
 * @example formatTotalValue(3, 25) => "3× 25,00€ = 75,00€"
 */
export function formatTotalValue(quantity: number, value: number): string {
  if (quantity === 1) {
    return formatCurrency(value);
  }
  return `${quantity}× ${formatCurrency(value)} = ${formatCurrency(quantity * value)}`;
}