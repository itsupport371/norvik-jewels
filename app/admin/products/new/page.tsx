import ProductForm, { emptyProductForm } from '../product-form';
import { getLiveGoldRate24kPer10g } from '@/lib/gold-rate';

export default async function NewProductPage() {
  const goldRate24kPer10g = await getLiveGoldRate24kPer10g();
  return <ProductForm initial={emptyProductForm} goldRate24kPer10g={goldRate24kPer10g} />;
}
