import { Brain, Timer, BarChart3, SlidersHorizontal } from 'lucide-react';
import { motion } from 'framer-motion';

const features = [
  {
    icon: <Brain className="text-purple-600 dark:text-purple-400" size={24} />,
    title: "AI Generated Questions",
    description: "Instantly create high-quality, diverse questions from any subject matter or pasted text."
  },
  {
    icon: <Timer className="text-blue-600 dark:text-blue-400" size={24} />,
    title: "Timed Practice",
    description: "Simulate real exam conditions with customizable timers and timed quiz sessions."
  },
  {
    icon: <BarChart3 className="text-green-600 dark:text-green-400" size={24} />,
    title: "Performance Analytics",
    description: "Get detailed insights into your strengths and weaknesses with post-quiz analytics."
  },
  {
    icon: <SlidersHorizontal className="text-orange-600 dark:text-orange-400" size={24} />,
    title: "Adaptive Difficulty",
    description: "Tailor the challenge level from beginner to advanced to match your learning pace."
  }
];

const FeaturesSection = () => {
  return (
    <section className="w-full max-w-7xl mx-auto px-6 py-24">
      <div className="text-center mb-16">
        <h2 className="text-3xl md:text-4xl font-extrabold text-zinc-900 dark:text-white mb-4">Supercharge Your Learning</h2>
        <p className="text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">Everything you need to create, practice, and analyze quizzes in one modern platform.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feature, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            whileHover={{ y: -8 }}
            className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/5 p-8 rounded-3xl hover:border-purple-500/30 dark:hover:border-purple-500/30 transition-all shadow-lg hover:shadow-2xl dark:shadow-none group cursor-default"
          >
            <div className="w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-sm">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{feature.title}</h3>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {feature.description}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

export default FeaturesSection;
