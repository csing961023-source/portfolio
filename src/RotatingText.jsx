import { AnimatePresence, motion } from 'framer-motion';

// Controlled slide variant of React Bits' RotatingText. The parent supplies
// the timing so the heading and the message never need competing timers.
const transition = { duration: .44, ease: [.22, 1, .36, 1] };

export default function RotatingText({ text }) {
    return (
        <span className="closing-rotation" aria-hidden="true">
            <AnimatePresence initial={false} mode="sync">
                <span key={text} className="closing-word">
                    {Array.from(text, (letter, i) => (
                        <motion.span key={i}
                            initial={{ y: '110%', opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: '-110%', opacity: 0 }}
                            transition={{ ...transition, delay: i * .021 }}
                        >{letter}</motion.span>
                    ))}
                </span>
            </AnimatePresence>
        </span>
    );
}
