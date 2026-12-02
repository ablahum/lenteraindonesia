// Force Light Mode Reset Script
// Add this temporarily to src/pages/index.astro at the end

<script>
  // TEMPORARY FIX: Force light mode on page load
  // Remove this once localStorage is cleared
  
  console.log('[DEBUG] Current theme in localStorage:', localStorage.getItem('theme'));
  console.log('[DEBUG] Has dark class:', document.documentElement.classList.contains('dark'));
  
  // Force light mode
  if (document.documentElement.classList.contains('dark')) {
    console.warn('[FORCE FIX] Removing dark class');
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');
  }
  
  // Log computed body background
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  console.log('[DEBUG] Body background:', bodyBg);
  
  if (bodyBg !== 'rgb(248, 250, 252)') {
    console.error('[ERROR] Body background is wrong! Expected rgb(248, 250, 252), got:', bodyBg);
  }
</script>
