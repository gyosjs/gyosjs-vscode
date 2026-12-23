<main @class(['page', 'active' => $active]) g-scope="Page">
  <h1>{{ $title }}</h1>
  <button @click="open = !open">Toggle</button>
  <div *if="open">{message}</div>
  <form method="get" g-boost g-search="{{ $delay }}" g-target="#results">
    <input name="q" type="search">
    <button>Find</button>
  </form>
  <section id="results" aria-live="polite"></section>
</main>
