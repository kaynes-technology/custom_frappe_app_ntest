# Copyright (c) 2026, Test and contributors
# For license information, please see license.txt

import io
import os
import shutil
import tempfile

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.utils import get_bench_path


class DumpTest(Document):
	pass


@frappe.whitelist()
def get_bench_apps():
	"""Return list of app names from the bench apps folder."""
	frappe.only_for("System Manager")
	bench_path = get_bench_path()
	apps_path = os.path.join(bench_path, "apps")
	if not os.path.isdir(apps_path):
		return []
	apps = [
		name
		for name in os.listdir(apps_path)
		if os.path.isdir(os.path.join(apps_path, name)) and not name.startswith(".")
	]
	return sorted(apps)


@frappe.whitelist()
def export_app_zip(app_name):
	"""Zip the given app folder and return as binary download."""
	frappe.only_for("System Manager")
	bench_path = get_bench_path()
	apps_path = os.path.join(bench_path, "apps")
	app_path = os.path.join(apps_path, app_name)
	if not app_name or app_name != os.path.basename(os.path.normpath(app_path)):
		frappe.throw(_("Invalid app name"))
	if not os.path.isdir(app_path):
		frappe.throw(_("App folder not found: {0}").format(app_name))

	# Build zip in a temp location (shutil.make_archive needs a dir to write to)
	tmpdir = tempfile.mkdtemp()
	try:
		zip_path = shutil.make_archive(
			os.path.join(tmpdir, app_name),
			"zip",
			apps_path,
			app_name,
		)
		with open(zip_path, "rb") as f:
			zip_content = f.read()
	finally:
		shutil.rmtree(tmpdir, ignore_errors=True)

	frappe.local.response.filename = f"{app_name}.zip"
	frappe.local.response.filecontent = zip_content
	frappe.local.response.type = "binary"
