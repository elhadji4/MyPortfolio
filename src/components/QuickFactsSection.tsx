import { MapPin, Calendar, GraduationCap, Coffee, Globe2, Dumbbell, SwissFranc as Swim, FlagTriangleRight, Bike, Music, Gamepad2, BookOpen, Camera, Plane, Palette, ChefHat, Shirt } from 'lucide-react';
import { ReactNode } from 'react';

type QuickFactsProps = {
  facts: Record<string, string>;
};

export default function QuickFactsSection({ facts }: QuickFactsProps) {
  // Map of fact IDs to their corresponding icons
  const factIcons: Record<string, ReactNode> = {
    'location': <MapPin className="w-5 h-5" />,
    'experience': <Calendar className="w-5 h-5" />,
    'education': <GraduationCap className="w-5 h-5" />,
    'coffee': <Coffee className="w-5 h-5" />,
    'languages': <Globe2 className="w-5 h-5" />,
    'gym': <Dumbbell className="w-5 h-5" />,
    'swimming': <Swim className="w-5 h-5" />,
    'football': <FlagTriangleRight className="w-5 h-5" />,
    'cycling': <Bike className="w-5 h-5" />,
    'music': <Music className="w-5 h-5" />,
    'gaming': <Gamepad2 className="w-5 h-5" />,
    'reading': <BookOpen className="w-5 h-5" />,
    'photography': <Camera className="w-5 h-5" />,
    'travel': <Plane className="w-5 h-5" />,
    'art': <Palette className="w-5 h-5" />,
    'cooking': <ChefHat className="w-5 h-5" />,
    'fashion': <Shirt className="w-5 h-5" />
  };

  // Convert facts object to array for rendering
  const factsArray = Object.entries(facts).map(([id, value]) => ({
    id,
    icon: factIcons[id] || <MapPin className="w-5 h-5" />,
    label: value
  }));

  return (
    <section className="py-12 bg-white dark:bg-primary">
      <div className="container mx-auto px-6">
        <div className="flex flex-wrap justify-center gap-8">
          {factsArray.map((fact, index) => (
            <div
              key={fact.id}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 animate-fade-up group hover:scale-105 transition-transform"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="p-2 rounded-full bg-primary-50 dark:bg-primary-700 text-accent group-hover:bg-accent/10 transition-colors">
                {fact.icon}
              </div>
              <span className="font-medium">{fact.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}