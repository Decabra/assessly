const getData = (name) => JSON.parse(localStorage.getItem(name));

const setData = (name, token) => {
    localStorage.setItem(name, JSON.stringify(token));
};

const removeData = (name) => {
    localStorage.removeItem(name);
};

const Store = {
    getData,
    setData,
    removeData
};

export default Store;
