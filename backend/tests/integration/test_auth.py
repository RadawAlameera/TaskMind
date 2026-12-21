from conftest import sign_in


def test_auth(guest):
    assert guest.get("/boards").status_code == 401
    guest.headers["Authorization"] = "Bearer invalid"
    assert guest.get("/boards").status_code == 401
    data = sign_in(guest, "a@example.org")
    assert guest.post("/auth/register", json=data).status_code == 409
    data["password"] += "x"
    assert guest.post("/auth/login", json=data).status_code == 401
    data["password"] = "ş" * 37
    assert guest.post("/auth/login", json=data).status_code == 422


def test_private(client):
    b = client.post("/boards", json={"name": "Özel"}).json()["id"]
    c = client.post(f"/boards/{b}/lists", json={"name": "A"}).json()["id"]
    t = client.post(f"/lists/{c}/tasks", json={"title": "X"}).json()["id"]
    sign_in(client, "b@example.org")
    assert client.get("/boards").json() == []
    for path in [f"/boards/{b}", f"/lists/{c}", f"/tasks/{t}"]:
        assert client.get(path).status_code == 404
        assert client.delete(path).status_code == 404
