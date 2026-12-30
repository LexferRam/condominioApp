import mongoose from 'mongoose';

/**
 * Contador atómico para secuencias autoincrementales (ej. nro_recibo).
 */
const CounterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  {
    collection: 'counters',
  }
);

export async function getNextSequence(name) {
  const Counter = mongoose.models.Counter || mongoose.model('Counter', CounterSchema);
  const doc = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return doc.seq;
}

export default mongoose.models.Counter || mongoose.model('Counter', CounterSchema);
