def test_nested_patch(client):
    b = client.post("/api/boards", json={"name": "B"}).json()["id"]
    path = f"/api/boards/{b}"
    assert client.patch(path, json={"name": "Ders"}).is_success
    c = client.post(path + "/lists", json={"name": "L"}).json()["id"]
    url = f"/api/lists/{c}"
    assert client.patch(url, json={"position": 3}).is_success
    assert client.get(path + "/lists").json()[0]["position"] == 3
    task = client.post(
        url + "/tasks", json={"title": "T", "due_date": "2026-12-22"}
    ).json()
    item = f"/api/tasks/{task['id']}"
    assert client.patch(item, json={"due_date": None, "status": "done"}).is_success
    task = client.get(url + "/tasks").json()[0]
    assert (
        task["due_date"] is None and task["title"] == "T" and task["status"] == "done"
    )
    assert client.patch(item, json={"list_id": 999}).status_code == 404
    assert client.delete(path).status_code == 204
    assert client.get(url + "/tasks").status_code == 404
