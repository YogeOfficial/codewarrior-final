import { motion } from "framer-motion";
import { forwardRef } from "react";
import { Course } from "@/data/mockData";
import { useNavigate } from "react-router-dom";

const CourseCard = forwardRef<HTMLDivElement, { course: Course }>(({ course }, ref) => {
  const navigate = useNavigate();
  return (
    <motion.div
      ref={ref}
      whileHover={{ scale: 1.02, y: -4 }}
      className="gradient-card rounded-lg p-5 cursor-pointer"
     onClick={() =>
  navigate("/coming-soon", {
    state: { title: course.title }
  })
}    >
      <div className="flex items-center gap-3 mb-3">
        <span className="text-3xl">{course.icon}</span>
        <div>
          <h3 className="font-display font-bold text-foreground">{course.title}</h3>
          <span className="text-xs text-muted-foreground font-mono">{course.difficulty}</span>
        </div>
      </div>
      <div className="mb-2">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>{course.completedLessons}/{course.totalLessons} lessons</span>
          <span>{course.progress}%</span>
        </div>
        <div className="h-2 bg-secondary rounded-full overflow-hidden">
          <motion.div
            className="h-full xp-gradient rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${course.progress}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
        </div>
      </div>
    </motion.div>
  );
});

CourseCard.displayName = "CourseCard";

export default CourseCard;
