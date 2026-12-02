#!/bin/bash
# Script untuk replace hardcoded hex colors dengan Tailwind utility classes

# Mapping colors:
# #121826 -> surface
# #0B0F19 -> deepspace  
# #07090E -> obsidian
# #1A2338 -> surface-hover

echo "Replacing hex colors with Tailwind utility classes..."

# Background colors
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#121826\]/dark:bg-surface/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#0B0F19\]/dark:bg-deepspace/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#07090E\]/dark:bg-obsidian/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#1A2338\]/dark:bg-surface-hover/g' {} +

# Background with opacity
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#121826\]\/70/dark:bg-surface\/70/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#121826\]\/60/dark:bg-surface\/60/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#121826\]\/80/dark:bg-surface\/80/g' {} +

find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#0B0F19\]\/70/dark:bg-deepspace\/70/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#0B0F19\]\/60/dark:bg-deepspace\/60/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#0B0F19\]\/95/dark:bg-deepspace\/95/g' {} +

find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#07090E\]\/85/dark:bg-obsidian\/85/g' {} +
find src/pages src/components src/layouts -type f -name "*.astro" -exec sed -i 's/dark:bg-\[#07090E\]\/80/dark:bg-obsidian\/80/g' {} +

echo "Done! Hex colors replaced with Tailwind classes."
echo "Files modified:"
find src/pages src/components src/layouts -type f -name "*.astro" | wc -l
