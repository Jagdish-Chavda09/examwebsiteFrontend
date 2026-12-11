const SERVER = import.meta.env.VITE_SERVER;

const header = {
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
};

export { SERVER, header };
