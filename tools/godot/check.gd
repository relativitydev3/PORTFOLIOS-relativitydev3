extends SceneTree

func _initialize():
    var model = load("res://johan.glb").instantiate()
    root.add_child(model)
    var skeleton = model.find_children("*", "Skeleton3D", true, false)[0]
    var player = model.find_children("*", "AnimationPlayer", true, false)[0]
    var meshes = model.find_children("*", "MeshInstance3D", true, false)
    var count = 0
    var ok = skeleton.get_bone_count() == 32
    for obj in meshes:
        for k in obj.mesh.get_surface_count():
            var mat = obj.get_active_material(k)
            ok = ok and mat is StandardMaterial3D and mat.vertex_color_use_as_albedo
            count += 1
    var h = skeleton.get_bone_global_rest(skeleton.find_bone("Head")).origin.y
    ok = ok and abs(h-1.14) < 0.01
    print("Meshes: ", meshes.size(), " materials: ",count," bones: ",skeleton.get_bone_count(), " Head.y: ",h)
    for clip in ["Intro","Blink","Typing","Idle","BrowRaise"]:
        if not player.has_animation(clip):
            ok = false
            continue
        var animation = player.get_animation(clip)
        player.play(clip)
        player.advance(0)
        var start = []
        for i in skeleton.get_bone_count():
            start.append(skeleton.get_bone_pose(i))
        var changed = false
        for n in range(8):
            player.advance(animation.length / 9.0)
            for i in skeleton.get_bone_count():
                if not start[i].is_equal_approx(skeleton.get_bone_pose(i)):
                    changed = true
        print(clip, " ", animation.length, "s, ",animation.get_track_count(), " tracks, pose changed: ", changed)
        ok = ok and changed
    print("Validation: ", ok)
    quit(0 if ok else 1)
