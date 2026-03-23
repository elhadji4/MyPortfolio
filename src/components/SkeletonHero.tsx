export default function SkeletonHero() {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-12 animate-pulse">
      <div className="relative">
        <div className="w-80 h-80 rounded-full bg-gray-300 dark:bg-gray-700"></div>
        <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-gray-400 dark:bg-gray-600 rounded-full"></div>
      </div>
      <div className="md:ml-12 text-center md:text-left space-y-4">
        <div className="h-12 bg-gray-300 dark:bg-gray-700 rounded w-80 mx-auto md:mx-0"></div>
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-96 mx-auto md:mx-0"></div>
        <div className="flex justify-center md:justify-start space-x-6 pt-4">
          <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
          <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
          <div className="w-12 h-12 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        </div>
        <div className="h-10 bg-gray-300 dark:bg-gray-700 rounded w-48 mx-auto md:mx-0 mt-8"></div>
      </div>
    </div>
  );
}
