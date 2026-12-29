import type { CurrencyAmounts } from './account-form';
import type { CategoryKind } from './movement-form';

export type CategoryReport = {
	id: string;
	name: string;
	kind: CategoryKind;
	amounts: CurrencyAmounts;
};

export type CategoryStyle = { icon: string; color: string };

const slot = (icon: string, index: number): CategoryStyle => ({ icon, color: `var(--category-${index})` });

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
	Comida: slot('🍽️', 1),
	Combustible: slot('⛽', 2),
	'Devolución de dinero': slot('🤝', 3),
	'Pago de servicios': slot('💡', 4),
	Compras: slot('🛍️', 5),
	Salud: slot('🩺', 6),
	Suscripciones: slot('📺', 7),
	'Pago de préstamo': slot('🏦', 8),
	'Comisión de billetera': slot('👛', 0),
	Sueldo: slot('💼', 1),
	Freelance: slot('💻', 2),
	Devoluciones: slot('↩️', 3),
	Otros: slot('📦', 4),
	'Préstamo recibido': slot('📥', 5)
};

const DEFAULT_STYLE = slot('🏷️', 0);

export function categoryStyle(name: string): CategoryStyle {
	return CATEGORY_STYLES[name] ?? DEFAULT_STYLE;
}
