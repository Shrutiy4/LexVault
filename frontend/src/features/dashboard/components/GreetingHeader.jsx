import { motion } from 'framer-motion';

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
};

const GreetingHeader = ({ name }) => (
  <motion.div
    initial={{ opacity: 0, y: -8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
  >
    <h1 className="text-3xl font-semibold tracking-tight text-foreground">
      {getGreeting()}, {name?.split(' ')[0] || 'there'}
    </h1>
    <p className="text-[15px] text-muted-foreground mt-2 leading-relaxed">
      Here's what's happening with your health records today.
    </p>
  </motion.div>
);

export default GreetingHeader;
