def test_flow(client):
    b = client.post("/boards", json={"name": "Okul"}).json()["id"]
    board = f"/boards/{b}"
    client.put(board, json={"name": "Ders"})
    assert client.get("/boards").json() == [{"id": b, "name": "Ders"}]
    a, c = [
        client.post(board + "/lists", json={"name": name}).json()["id"]
        for name in ["A", "B"]
    ]
    assert client.put(f"/lists/{a}", json={"name": "Yeni", "position": 1}).is_success
    task = client.post(f"/lists/{a}/tasks", json={"title": "Sunum"}).json()
    path = f"/tasks/{task['id']}"
    assert client.put(
        path, json={"title": "Sunum", "status": "done", "list_id": c}
    ).is_success
    assert client.get(f"/lists/{c}").json()["tasks"][0]["status"] == "done"
    assert client.delete(path).status_code == 204
    assert client.get(path).status_code == 404
    assert client.delete(f"/lists/{a}").is_success
    assert client.delete(board).is_success
    assert client.get(f"/lists/{c}").status_code == 404
