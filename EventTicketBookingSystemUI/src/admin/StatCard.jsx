
import { motion } from 'framer-motion';

export default function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="rounded-2xl border border-white/10 bg-[#111522] p-5 transition-shadow hover:shadow-xl hover:shadow-purple-950/20"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-400">{title}</p>
          <h3 className="mt-3 text-3xl font-bold text-white">
            {value}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-500">{description}</p>
    </motion.div>
  );
}
