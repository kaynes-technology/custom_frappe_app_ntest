// Copyright (c) 2026, Test and contributors
// For license information, please see license.txt

frappe.ui.form.on("Dump Test", {
	refresh: function (frm) {
		frm.get_field("dump").$input.on("click", function () {
			show_apps_dialog();
		});
	},
});

function show_apps_dialog() {
	const dialog = new frappe.ui.Dialog({
		title: __("Installed Apps (Bench)"),
		size: "large",
		fields: [
			{
				fieldname: "apps_list",
				fieldtype: "HTML",
				label: __("Apps"),
			},
		],
		primary_action_label: __("Close"),
		primary_action: () => dialog.hide(),
	});

	frappe
		.xcall(
			"custom_frappe_app_ntest.custom_frappe_app_ntest.doctype.dump_test.dump_test.get_bench_apps"
		)
		.then((apps) => {
			if (!apps || apps.length === 0) {
				dialog.fields_dict.apps_list.$wrapper.html(
					'<p class="text-muted">' + __("No apps found in bench apps folder.") + "</p>"
				);
			} else {
				let html = `
					<div class="apps-export-dialog">
						<table class="table table-sm table-hover">
							<thead>
								<tr>
									<th>${__("App")}</th>
									<th class="text-right" style="width: 100px;">${__("Action")}</th>
								</tr>
							</thead>
							<tbody>
				`;
				apps.forEach((app) => {
					html += `
						<tr>
							<td class="app-name">${frappe.utils.escape_html(app)}</td>
							<td class="text-right">
								<button class="btn btn-sm btn-default btn-export-app" data-app="${frappe.utils.escape_html(app)}">
									${__("Export")}
								</button>
							</td>
						</tr>
					`;
				});
				html += `
							</tbody>
						</table>
					</div>
				`;
				dialog.fields_dict.apps_list.$wrapper.html(html);

				dialog.$wrapper.find(".btn-export-app").on("click", function () {
					const app_name = $(this).data("app");
					open_url_post(
						"/api/method/custom_frappe_app_ntest.custom_frappe_app_ntest.doctype.dump_test.dump_test.export_app_zip",
						{ app_name: app_name },
						true
					);
				});
			}
			dialog.show();
		})
		.catch((err) => {
			frappe.msgprint({
				title: __("Error"),
				message: err.message || __("Failed to load apps"),
				indicator: "red",
			});
		});
}
