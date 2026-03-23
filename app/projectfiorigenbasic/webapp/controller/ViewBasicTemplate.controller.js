sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, MessageBox, Fragment, MessageToast, Filter, FilterOperator) {
    "use strict";

    return Controller.extend("projectfiorigenbasic.controller.ViewBasicTemplate", {
        onInit() {
        },
        submit: function () {
            var name = this.getView().byId("name").getValue();
            var dept = this.getView().byId("dept").getValue();
            var location = this.getView().byId("location").getValue();
            var PM = this.getView().byId("PM").getValue();
            var oModle = this.getView().getModel();
            var oContext = oModle.bindList("/Employees").create({
                "name": name,
                "dept": dept,
                "location": location,
                "PM": PM
            });

            oContext.created().then(() => {
                MessageBox.success("data added successfully");
                this.getView().byId("PM").setValue(null);
            }).catch((err) => {
                MessageBox.error("there are some error");
                console.error("error" + err);
            });

        },
        hideAllPanels() {
            this.byId("_IDGenPanel1").setVisible(false);
            this.byId("_IDGenPanel2").setVisible(false);
            this.byId("_IDGenPanel3").setVisible(false);
        },
        onCollapseExpandPress: function () {
            var oSideNavigation = this.byId("sideNavigation");
            var bExpanded = oSideNavigation.getExpanded();

            oSideNavigation.setExpanded(!bExpanded);
        },
        onCollAddNewEmployee: function () {
            this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel1");
            oPanel.setVisible(true);
        },
        onCollViewEmployee: function () {
            this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel2");
            oPanel.setVisible(true);
        },
        onEditShow() {
            this.hideAllPanels();
            var oPanel = this.byId("_IDGenPanel3");
            oPanel.setVisible(true);
        },
        onActionPressed: function (oEvent) {
            var obutton = oEvent.getSource();
            var oContext = obutton.getBindingContext();
            this._oSelectedContext = oContext;
            if (!this._oAction) {
                Fragment.load({
                    id: this.getView().getId(),
                    name: "projectfiorigenbasic.view.Action",
                    controller: this
                }).then(function (oAction) {
                    this._oAction = oAction;
                    this.getView().addDependent(this._oAction);
                    this._oAction.openBy(obutton);
                }.bind(this));
            }
            else {
                this._oAction.openBy(obutton);
            }

        },
        onActionDeletePressed: function () {
            var oContext = this._oSelectedContext;
            var id = oContext.getProperty("ID");
            MessageBox.confirm("are you delete this data with " + id + "?", {
                actions: [MessageBox.Action.YES, MessageBox.Action.NO],
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.YES) {
                        oContext.delete().then(() => {
                            sap.m.MessageBox.success("Deleted successfully");
                        }).catch((error) => {
                            sap.m.MessageBox.error("Delete failed " + error);
                        });
                    }
                }

            })

        },
        onActionEditPressed: function () {
            var odata = this._oSelectedContext.getObject();
            MessageToast.show("edit data is " + odata.ID);
            this.onEditShow();
            var oModle = this.getOwnerComponent().getModel();
            var aFilter = [
                new Filter("ID", FilterOperator.EQ, odata.ID)
            ];
            var obind = oModle.bindList("/Employees");
            obind.filter(aFilter);
            obind.requestContexts().then((aContexts) => {
                if (aContexts.length > 0) {
                    aContexts.forEach((oContext) => {
                        let odata = oContext.getObject();
                        this.getView().byId("nameE").setValue(odata.name);
                        this.getView().byId("deptE").setValue(odata.dept);
                        this.getView().byId("locationE").setValue(odata.location);
                        this.getView().byId("PME").setValue(odata.PM);
                        this.getView().byId("EditIDE").setValue(odata.ID);
                    });
                }
                else {
                    MessageBox.error("No Data found");
                }

            }).catch((error) => {
                MessageBox.error("No Data found" + error);
            });


        },
        updatepress: function () {
            var nameN = this.getView().byId("nameE").getValue();
            var deptN = this.getView().byId("deptE").getValue();
            var locationN = this.getView().byId("locationE").getValue();  
            var PMN = this.getView().byId("PME").getValue();                    
            var EditIDE = this.getView().byId("EditIDE").getValue();

            var oUpdateModle = this.getView().getModel();
            var oContext = oUpdateModle.bindContext("/Employees('"+EditIDE +"')").getBoundContext();

            var oView = this.getView();
            function resetBusy(){
                oView.setBusy(false);
            }
            oView.setBusy(true);
            oContext.setProperty("name",nameN);            
            oContext.setProperty("dept",deptN);            
            oContext.setProperty("location",locationN);   
            oContext.setProperty("PM",PMN);

            oUpdateModle.submitBatch("auto").then(function(){
                resetBusy();
                MessageBox.success("update successfully");
            }).catch((error) => {
                resetBusy();
                MessageBox.error("update faild "+error);    
            }) ;
        }


        

    });
});