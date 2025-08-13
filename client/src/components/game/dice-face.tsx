import { cn } from "@/lib/utils";

interface DiceFaceProps {
  value: number;
  isRolling?: boolean;
  className?: string;
}

export function DiceFace({ value, isRolling = false, className }: DiceFaceProps) {
  const getDots = (num: number) => {
    const dotPositions = {
      1: [4], // center
      2: [0, 8], // top-left, bottom-right
      3: [0, 4, 8], // top-left, center, bottom-right
      4: [0, 2, 6, 8], // corners
      5: [0, 2, 4, 6, 8], // corners + center
      6: [0, 2, 3, 5, 6, 8], // two columns
    };

    return dotPositions[num as keyof typeof dotPositions] || [];
  };

  const activeDots = getDots(value);

  return (
    <div 
      className={cn(
        "dice-face w-12 h-12 bg-white rounded-lg border-2 border-gray-300 shadow-lg relative p-1",
        isRolling && "dice-rolling",
        className
      )}
      data-testid={`dice-face-${value}`}
    >
      <div className="grid grid-cols-3 grid-rows-3 w-full h-full gap-0">
        {Array.from({ length: 9 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "flex items-center justify-center",
              activeDots.includes(index) 
                ? "after:content-[''] after:w-2 after:h-2 after:bg-black after:rounded-full" 
                : ""
            )}
          />
        ))}
      </div>
    </div>
  );
}