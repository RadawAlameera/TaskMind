def test_card_data(client):
    meta = {
        "contact_email": "test@example.org",
        "due_time": "18:30",
        "cover_image": "/covers/office_example.jpg",
        "description": "Not",
    }
    board = client.post("/api/boards", json=dict(meta, name="Plan")).json()
    url = f"/api/boards/{board['id']}"
    column = client.post(url + "/lists", json=dict(meta, name="Bugün")).json()
    path = f"/api/lists/{column['id']}/tasks"
    task = client.post(
        path, json=dict(meta, title="Sunum", location="Salon", assignee="Ada")
    ).json()
    item = f"/api/tasks/{task['id']}"
    assert client.patch(item, json={"status": "done"}).is_success
    saved = client.get(url).json()
    first = saved["lists"][0]
    row = first["tasks"][0]
    for record in (saved, first, row):
        assert all(record[k] == v for k, v in meta.items())
    assert row["location"] == "Salon" and row["assignee"] == "Ada"
    assert (
        client.patch(item, json={"cover_image": None, "due_time": None}).json()[
            "cover_image"
        ]
        is None
    )
    for data in [
        {"due_time": "25:00"},
        {"contact_email": "invalid"},
        {"cover_image": "https://example.org/pixel"},
    ]:
        assert client.patch(item, json=data).status_code == 422


def test_template(client):
    assert client.get("/api/boards").json() == []
    res = client.post("/api/boards/templates/office")
    assert res.status_code == 201
    board = res.json()
    saved = client.get(f"/api/boards/{board['id']}").json()
    assert saved == board
    assert [len(col["tasks"]) for col in saved["lists"]] == [4, 3, 2, 2]
    assert saved["lists"][3]["tasks"][0]["status"] == "done"
