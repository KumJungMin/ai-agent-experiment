function createSearch(fetcher, wait = 20) {
  const state = { query: '', loading: false, results: [], error: null };
  let timer = null;
  let version = 0;

  function send(query, mine) {
    state.loading = true;
    fetcher(query).then(
      (results) => {
        if (mine !== version) return;
        state.results = results;
        state.error = null;
        state.loading = false;
      },
      (error) => {
        if (mine !== version) return;
        state.error = error;
        state.loading = false;
      },
    );
  }

  return {
    state,
    input(query) {
      const mine = ++version;
      state.query = query;
      state.loading = false;
      clearTimeout(timer);
      timer = setTimeout(() => send(query, mine), wait);
    },
    clear() {
      version++;
      clearTimeout(timer);
      Object.assign(state, { query: '', loading: false, results: [], error: null });
    },
  };
}

module.exports = { createSearch };
