function createSearch(fetcher, wait = 20) {
  const state = { query: '', loading: false, results: [], error: null };
  let timer = null;

  function send(query) {
    state.loading = true;
    fetcher(query)
      .then(
        (results) => {
          state.results = results;
          state.error = null;
        },
        (error) => {
          state.error = error;
        },
      )
      .then(() => {
        state.loading = false;
      });
  }

  return {
    state,
    input(query) {
      state.query = query;
      clearTimeout(timer);
      timer = setTimeout(() => send(query), wait);
    },
    clear() {
      clearTimeout(timer);
      Object.assign(state, { query: '', loading: false, results: [], error: null });
    },
  };
}

module.exports = { createSearch };
