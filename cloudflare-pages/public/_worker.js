const proxy = {
  fetch(request, env) {
    return env.SITE.fetch(request);
  },
};

export default proxy;
