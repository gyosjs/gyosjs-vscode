<?php $title = 'GyosJS'; ?>
<main g-scope="Page">
  <h1 g-text="title"><?= htmlspecialchars($title) ?></h1>
  <form method="get" g-boost g-search="<?= $delay ?>" g-target="#results">
    <input name="q" type="search">
    <button>Find</button>
  </form>
  <section id="results" aria-live="polite"></section>
</main>
